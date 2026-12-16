import { packEnclose, packSiblings } from "d3-hierarchy";
import type { AtlasRow } from "@/lib/atlas/model";

const ANCHOR_NAME = "Sapiens First Global";

const HUES = [
  "var(--color-pink)",
  "var(--color-blue)",
  "var(--color-success)",
  "var(--color-purple)",
  "var(--color-coral)",
  "var(--color-navy)",
];

export type PackedNode = {
  row: AtlasRow;
  children: PackedNode[];
  parent?: PackedNode;
  x: number;
  y: number;
  r: number;
  depth: number;
  hue: string;
};

function createNode(row: AtlasRow): PackedNode {
  return {
    row,
    children: [],
    x: 0,
    y: 0,
    r: 0,
    depth: 0,
    hue: "var(--color-foreground)",
  };
}

function paint(node: PackedNode, hue: string) {
  node.hue = hue;
  node.children.forEach((child) => paint(child, hue));
}

function pack(node: PackedNode, depth: number) {
  node.depth = depth;
  if (!node.children.length) {
    node.r = node.row.type === "Role" ? 20 : 34;
    return;
  }
  node.children.forEach((child) => pack(child, depth + 1));
  const gap = circlesOf(node).length ? 14 : 8;
  const disks = node.children.map((child) => ({
    r: child.r + gap / 2,
    x: 0,
    y: 0,
    child,
  }));
  packSiblings(disks);
  const enclosed = packEnclose(disks);
  for (const disk of disks) {
    disk.child.x = disk.x - enclosed.x;
    disk.child.y = disk.y - enclosed.y;
  }
  const band = depth === 0 ? 16 : depth === 1 ? 30 : 26;
  node.r = enclosed.r + band;
}

function place(node: PackedNode) {
  for (const child of node.children) {
    child.x += node.x;
    child.y += node.y;
    place(child);
  }
}

export function circleLayout(rows: AtlasRow[]) {
  const root = createNode({
    id: "sapiens-first",
    name: "Sapiens First Movement",
    type: "Circle",
    parent_circle_id: null,
    purpose: null,
    accountabilities: null,
    privileges: null,
    definition_note: null,
  });
  const nodes = new Map(rows.map((row) => [row.id, createNode(row)]));
  for (const node of nodes.values()) {
    node.parent = nodes.get(node.row.parent_circle_id ?? "") ?? root;
    node.parent.children.push(node);
  }

  const anchor = circlesOf(root).find(
    (circle) => circle.row.name === ANCHOR_NAME,
  );
  if (anchor) anchor.hue = "var(--color-yellow)";
  circlesOf(root)
    .flatMap((circle) => (circle === anchor ? circlesOf(circle) : circle))
    .sort((a, b) => a.row.id.localeCompare(b.row.id))
    .forEach((branch, index) => paint(branch, HUES[index % HUES.length]));

  pack(root, 0);
  place(root);
  return { root, nodes };
}

export function circlesOf(node: PackedNode) {
  return node.children.filter((child) => child.row.type === "Circle");
}

export function rolesOf(node: PackedNode) {
  return node.children.filter((child) => child.row.type === "Role");
}

export function countInside(node: PackedNode, type: AtlasRow["type"]): number {
  return node.children.reduce(
    (sum, child) =>
      sum + (child.row.type === type ? 1 : 0) + countInside(child, type),
    0,
  );
}

export function ancestors(node: PackedNode) {
  const chain: PackedNode[] = [];
  for (let parent = node.parent; parent; parent = parent.parent)
    chain.unshift(parent);
  return chain;
}

export function nodeHref(node: PackedNode) {
  return node.depth === 0 ? "#circles" : `#${node.row.id}`;
}

export function hashId(hash: string) {
  return hash.replace(/^#(.*\/)?/, "");
}
