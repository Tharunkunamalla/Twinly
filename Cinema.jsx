import React from "react";
import { PerspectiveCamera, Vector3 } from "three";
const rows = "ABCDE";
export default function Cinema({ me, answers, a, set }) {
  const camera = new PerspectiveCamera(39, 1.5, 0.1, 100);
  camera.position.set(answers ? 0 : me ? 5 : -5, 10, 12);
  camera.lookAt(0, 0.6, 0);
  camera.updateMatrixWorld();
  function project(x, y, z) {
    const v = new Vector3(x, y, z).project(camera);
    return [300 + 300 * v.x, 200 - 200 * v.y];
  }
  const corners = [
    [-5, -5],
    [5, -5],
    [5, 4.5],
    [-5, 4.5],
  ].map(([x, z]) => project(x, 0, z).join(","));
  return (
    <>
      <svg viewBox="0 0 600 400" className="w-full rounded-2xl bg-[#221632]">
        <polygon points={corners.join(" ")} fill="#423452" />
        <polygon
          fill="#faf2ff"
          points={[
            [-4, 0],
            [4, 0],
            [4, 1.4],
            [-4, 1.4],
          ]
            .map(([x, y]) => project(x, y, -4.7).join(","))
            .join(" ")}
        />
        {Array.from({ length: 40 }, (_, i) => {
          const row = Math.floor(i / 8),
            col = i % 8;
          const [x, y] = project(
            (col - 3.5) * 1.02 + (col < 4 ? -0.35 : 0.35),
            row * 0.26,
            (row - 2) * 1.63,
          );
          const selected = (answers || [a]).map(
            (v) =>
              v && Math.round(v[0] * 7) === col && Math.round(v[1] * 4) === row,
          );
          const choose = () => {
            if (!answers) set([col / 7, row / 4]);
          };
          const id = rows[row] + (col + 1);
          return {
            y,
            node: (
              <g
                key={id}
                aria-label={id}
                role="button"
                tabIndex={answers ? -1 : 0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") choose();
                }}
                onClick={choose}
                transform={
                  "translate(" +
                  x +
                  " " +
                  y +
                  ") scale(" +
                  (y / 500 + 0.54) +
                  ")"
                }
                className="cursor-pointer hover:brightness-125"
              >
                <rect
                  x="-18"
                  y="-16"
                  width="36"
                  height="32"
                  rx="8"
                  fill="#67142e"
                />
                <rect
                  x="-17"
                  y="-20"
                  width="34"
                  height="30"
                  rx="8"
                  fill={
                    selected[0] && selected[1]
                      ? "#de33b7"
                      : selected[0]
                        ? answers || !me
                          ? "#7641ff"
                          : "#f86620"
                        : selected[1]
                          ? "#f86620"
                          : "#b63452"
                  }
                  stroke={selected.some(Boolean) ? "white" : "#ec6578"}
                  strokeWidth="2"
                />
                <text
                  y="0"
                  fill="white"
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {id}
                </text>
              </g>
            ),
          };
        })
          .sort((a, b) => a.y - b.y)
          .map((s) => s.node)}
      </svg>
      <small>
        {answers
          ? "Shared view · A pink seat means an exact match."
          : "Different camera angles · Select a seat."}
      </small>
    </>
  );
}
