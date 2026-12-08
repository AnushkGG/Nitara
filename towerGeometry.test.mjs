import { crossFootprint, polygonArea, floorBoundaries, floorFromY } from "./towerGeometry.ts";
import assert from "node:assert/strict";
const p = crossFootprint({ spanX: 40, spanZ: 40, armWidthX: 12, armWidthZ: 12 });
assert.equal(p.length, 12);
// plus sign area = 2*(span*arm) - arm^2
assert.equal(Math.abs(polygonArea(p)), 2*40*12 - 12*12);
assert.ok(polygonArea(p) > 0, "counter-clockwise");
const spec = { totalFloors: 20, typicalHeight: 3, groundHeight: 5, terraceHeight: 4 };
const b = floorBoundaries(spec);
assert.equal(b.length, 22);                 // 20 floors + terrace => 21 segments => 22 boundaries
assert.equal(b[1], 5);
assert.equal(floorFromY(0, b, 20), 0);
assert.equal(floorFromY(4.99, b, 20), 0);
assert.equal(floorFromY(5, b, 20), 1);
assert.equal(floorFromY(5 + 19*3 - 0.01, b, 20), 19);   // top floor
assert.equal(floorFromY(5 + 19*3 + 0.5, b, 20), null);  // terrace
assert.equal(floorFromY(-1, b, 20), null);
// every sampled height maps to exactly one floor and floors are monotonic
let last = -1;
for (let y = 0; y < b[b.length-2]; y += 0.1) { const f = floorFromY(y, b, 20); assert.ok(f !== null && f >= last); last = f; }
assert.throws(() => floorBoundaries({ ...spec, totalFloors: 0 }));
assert.throws(() => crossFootprint({ spanX: 10, spanZ: 10, armWidthX: 10, armWidthZ: 4 }));
console.log("ALL GEOMETRY TESTS PASSED");
