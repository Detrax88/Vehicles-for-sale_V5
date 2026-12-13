import { useEffect, useRef, useState } from "react";

const parseNum = (val, fallback) => {
  const num = parseFloat(String(val ?? fallback).replace("%", ""));
  return Number.isFinite(num) ? num : fallback;
};

const buildHlState = (initialHl) => {
  if (!initialHl) return null;
  return {
    nearX: initialHl.nearX ?? "43.5%",
    nearY: initialHl.nearY ?? "51.5%",
    farX: initialHl.farX ?? "10.5%",
    farY: initialHl.farY ?? "49.5%",
    size: initialHl.size ?? 1,
    intensity: initialHl.intensity ?? 1,
  };
};

/**
 * Fényszóró-kalibráló sáv dark mode-hoz (pozíció, méret és fényerő).
 */
export default function HeadlightTuner({ vehicle, initialHl, onChange }) {
  const [hl, setHl] = useState(() => buildHlState(initialHl));
  const [copied, setCopied] = useState(false);
  const prevVehicleIdRef = useRef(vehicle?.id);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (prevVehicleIdRef.current === vehicle?.id) return;
    prevVehicleIdRef.current = vehicle?.id;
    const next = buildHlState(initialHl);
    setHl(next);
    setCopied(false);
    onChangeRef.current?.(next);
  }, [vehicle?.id, initialHl]);

  if (!vehicle || !hl) return null;

  const updateField = (key, value) => {
    const updated = { ...hl, [key]: value };
    setHl(updated);
    setCopied(false);
    onChangeRef.current?.(updated);
  };

  const handleCopy = () => {
    const snippet = `hl: { nearX: "${hl.nearX}", nearY: "${hl.nearY}", farX: "${hl.farX}", farY: "${hl.farY}", size: ${hl.size}, intensity: ${hl.intensity} }`;
    navigator.clipboard?.writeText(snippet);
    setCopied(true);
  };

  return (
    <div className="hl-tuner-bar">
      <div className="hl-tuner-head">
        <span>
          Lámpák (#{vehicle.id} {vehicle.gyarto} {vehicle.model})
        </span>
        <button type="button" onClick={handleCopy}>
          {copied ? "Másolva!" : "hl másolása"}
        </button>
      </div>
      <div className="hl-tuner-grid">
        <label>
          Jobb X ({hl.nearX})
          <input
            type="range"
            min="25"
            max="65"
            step="0.5"
            value={parseNum(hl.nearX, 43.5)}
            onChange={(e) => updateField("nearX", `${Number(e.target.value).toFixed(1)}%`)}
          />
        </label>
        <label>
          Jobb Y ({hl.nearY})
          <input
            type="range"
            min="35"
            max="70"
            step="0.5"
            value={parseNum(hl.nearY, 51.5)}
            onChange={(e) => updateField("nearY", `${Number(e.target.value).toFixed(1)}%`)}
          />
        </label>
        <label>
          Bal X ({hl.farX})
          <input
            type="range"
            min="2"
            max="35"
            step="0.5"
            value={parseNum(hl.farX, 10.5)}
            onChange={(e) => updateField("farX", `${Number(e.target.value).toFixed(1)}%`)}
          />
        </label>
        <label>
          Bal Y ({hl.farY})
          <input
            type="range"
            min="35"
            max="70"
            step="0.5"
            value={parseNum(hl.farY, 49.5)}
            onChange={(e) => updateField("farY", `${Number(e.target.value).toFixed(1)}%`)}
          />
        </label>
        <label>
          Méret ({Number(hl.size).toFixed(2)}×)
          <input
            type="range"
            min="0.5"
            max="1.8"
            step="0.05"
            value={parseNum(hl.size, 1)}
            onChange={(e) => updateField("size", Number(e.target.value))}
          />
        </label>
        <label>
          Fényerő ({Math.round(parseNum(hl.intensity, 1) * 100)}%)
          <input
            type="range"
            min="0.2"
            max="1.5"
            step="0.05"
            value={parseNum(hl.intensity, 1)}
            onChange={(e) => updateField("intensity", Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}