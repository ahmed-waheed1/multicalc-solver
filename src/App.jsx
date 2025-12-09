import React, { useState } from "react";
import { Calculator, TrendingUp, Minimize2, Maximize2 } from "lucide-react";
import * as math from "mathjs";

const MultiCalcSolver = () => {
  const [activeTab, setActiveTab] = useState("local");
  const [fx, setFx] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Parse function string and evaluate at point
  const evaluateFunction = (funcStr, x, y, z = 0) => {
    try {
      const scope = { x, y, z };
      return math.evaluate(funcStr, scope);
    } catch {
      throw new Error("Invalid function syntax");
    }
  };

  // Calculate partial derivatives numerically
  const partialDerivative = (funcStr, variable, x, y, z = 0) => {
    const h = 0.0001;
    const scope1 = { x, y, z };
    const scope2 = { x, y, z };

    if (variable === "x") {
      scope2.x += h;
    } else if (variable === "y") {
      scope2.y += h;
    } else if (variable === "z") {
      scope2.z += h;
    }

    const f1 = math.evaluate(funcStr, scope1);
    const f2 = math.evaluate(funcStr, scope2);

    return (f2 - f1) / h;
  };

  // Find critical points using Newton's method
  const findCriticalPoints = (funcStr) => {
    const points = [];
    const startPoints = [
      [0, 0],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
      [2, 2],
      [-2, -2],
      [0, 1],
      [1, 0],
    ];

    for (let start of startPoints) {
      let [x, y] = start;
      let converged = false;

      for (let i = 0; i < 50; i++) {
        const fx_val = partialDerivative(funcStr, "x", x, y);
        const fy_val = partialDerivative(funcStr, "y", x, y);

        if (Math.abs(fx_val) < 0.001 && Math.abs(fy_val) < 0.001) {
          converged = true;
          break;
        }

        x = x - fx_val * 0.1;
        y = y - fy_val * 0.1;
      }

      if (converged) {
        const isDuplicate = points.some(
          (p) => Math.abs(p.x - x) < 0.01 && Math.abs(p.y - y) < 0.01
        );

        if (!isDuplicate) {
          points.push({
            x: parseFloat(x.toFixed(4)),
            y: parseFloat(y.toFixed(4)),
          });
        }
      }
    }

    return points;
  };

  // Calculate discriminant D = fxx * fyy - fxy^2
  const calculateDiscriminant = (funcStr, x, y) => {
    const fxx =
      partialDerivative(funcStr, "x", x + 0.0001, y) -
      partialDerivative(funcStr, "x", x, y);
    const fyy =
      partialDerivative(funcStr, "y", x, y + 0.0001) -
      partialDerivative(funcStr, "y", x, y);
    const fxy =
      (partialDerivative(funcStr, "y", x + 0.0001, y) -
        partialDerivative(funcStr, "y", x, y)) /
      0.0001;

    return {
      D: fxx * fyy - fxy * fxy,
      fxx,
      fyy,
      fxy,
    };
  };

  const solveLocalExtremes = () => {
    setError("");
    setResult(null);

    try {
      if (!fx.trim()) {
        setError("Please enter a function f(x,y)");
        return;
      }

      const criticalPoints = findCriticalPoints(fx);

      if (criticalPoints.length === 0) {
        setError(
          "No critical points found. Try a different function or initial values."
        );
        return;
      }

      const analysis = criticalPoints.map((point) => {
        const { D, fxx, fyy, fxy } = calculateDiscriminant(
          fx,
          point.x,
          point.y
        );
        const fValue = evaluateFunction(fx, point.x, point.y);

        let type = "";
        if (D < -0.001) {
          type = "Saddle Point";
        } else if (D > 0.001) {
          type = fxx < 0 ? "Local Maximum" : "Local Minimum";
        } else {
          type = "Test Failed (D ≈ 0)";
        }

        return {
          point,
          D: parseFloat(D.toFixed(4)),
          fxx: parseFloat(fxx.toFixed(4)),
          fyy: parseFloat(fyy.toFixed(4)),
          fxy: parseFloat(fxy.toFixed(4)),
          type,
          value: parseFloat(fValue.toFixed(4)),
        };
      });

      setResult({ type: "local", data: analysis });
    } catch (e) {
      setError(e.message || "Error calculating extremes");
    }
  };

  const calculateGradient = () => {
    setError("");
    setResult(null);

    try {
      if (!fx.trim()) {
        setError("Please enter a function");
        return;
      }

      const x = 1,
        y = 1,
        z = 1;

      const gradX = partialDerivative(fx, "x", x, y, z);
      const gradY = partialDerivative(fx, "y", x, y, z);
      const gradZ = fx.includes("z") ? partialDerivative(fx, "z", x, y, z) : 0;

      setResult({
        type: "gradient",
        data: {
          x: parseFloat(gradX.toFixed(4)),
          y: parseFloat(gradY.toFixed(4)),
          z: parseFloat(gradZ.toFixed(4)),
        },
      });
    } catch (e) {
      setError(e.message || "Error calculating gradient");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-6 border border-white/20">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <Calculator className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                MultiCalc Solver
              </h1>
              <p className="text-sm text-gray-500 mt-1">Advanced multivariable calculus</p>
            </div>
          </div>

          <p className="text-gray-600 mb-8 text-lg leading-relaxed">
            Solve multivariable calculus problems: find critical points,
            classify extremes, and calculate gradient vectors with precision.
          </p>

          <div className="flex gap-3 mb-8 p-1 bg-gray-100 rounded-xl">
            <button
              onClick={() => setActiveTab("local")}
              className={`flex-1 px-6 py-3 font-medium transition-all duration-300 rounded-lg ${
                activeTab === "local"
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg transform scale-105"
                  : "text-gray-600 hover:text-gray-800 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <TrendingUp className="w-5 h-5" />
                <span>Local Extremes</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab("gradient")}
              className={`flex-1 px-6 py-3 font-medium transition-all duration-300 rounded-lg ${
                activeTab === "gradient"
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg transform scale-105"
                  : "text-gray-600 hover:text-gray-800 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Maximize2 className="w-5 h-5" />
                <span>Gradient Vector</span>
              </div>
            </button>
          </div>

          {activeTab === "local" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Function f(x, y)
                </label>
                <input
                  type="text"
                  value={fx}
                  onChange={(e) => setFx(e.target.value)}
                  placeholder="e.g., 2*x*y - 5*x^2 - 2*y^2 + 4*x - 4"
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50 focus:bg-white text-lg font-mono"
                />
                <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                  <span className="text-indigo-500">💡</span>
                  Use * for multiplication, ^ for power, sqrt() for square root
                </p>
              </div>

              <button
                onClick={solveLocalExtremes}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Find Critical Points & Classify
              </button>
            </div>
          )}
          {activeTab === "gradient" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Function f(x, y) or f(x, y, z)
                </label>
                <input
                  type="text"
                  value={fx}
                  onChange={(e) => setFx(e.target.value)}
                  placeholder="e.g., 3*x^2*y + cos(3*z)"
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50 focus:bg-white text-lg font-mono"
                />
                <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                  <span className="text-indigo-500">📍</span>
                  Gradient evaluated at point (1, 1, 1)
                </p>
              </div>

              <button
                onClick={calculateGradient}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Calculate Gradient ∇f
              </button>
            </div>
          )}

          {error && (
            <div className="mt-6 p-5 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 shadow-sm animate-shake">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚠️</span>
                <span className="flex-1">{error}</span>
              </div>
            </div>
          )}

          {result && result.type === "local" && (
            <div className="mt-8 space-y-5 animate-fadeIn">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <span className="text-indigo-600">📊</span>
                Results
              </h3>
              {result.data.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-gray-200 hover:border-indigo-300 transition-all duration-300 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-xl text-gray-800">
                      Point ({item.point.x}, {item.point.y})
                    </h4>
                    <span
                      className={`px-4 py-2 rounded-full text-sm font-semibold shadow-md ${
                        item.type === "Local Maximum"
                          ? "bg-gradient-to-r from-green-400 to-emerald-500 text-white"
                          : item.type === "Local Minimum"
                          ? "bg-gradient-to-r from-blue-400 to-indigo-500 text-white"
                          : item.type === "Saddle Point"
                          ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                      <span className="text-gray-500 text-sm">D = </span>
                      <span className="font-mono font-bold text-lg text-gray-800">{item.D}</span>
                    </div>
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                      <span className="text-gray-500 text-sm">f(x,y) = </span>
                      <span className="font-mono font-bold text-lg text-indigo-600">
                        {item.value}
                      </span>
                    </div>
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                      <span className="text-gray-500 text-sm">f_xx = </span>
                      <span className="font-mono font-bold text-lg text-gray-800">{item.fxx}</span>
                    </div>
                    <div className="p-3 bg-white rounded-lg shadow-sm">
                      <span className="text-gray-500 text-sm">f_yy = </span>
                      <span className="font-mono font-bold text-lg text-gray-800">{item.fyy}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {result && result.type === "gradient" && (
            <div className="mt-8 p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-200 shadow-lg animate-fadeIn">
              <h3 className="text-2xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                <span className="text-indigo-600">∇</span>
                Gradient Vector
              </h3>
              <div className="font-mono text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                ∇f = {result.data.x}i + {result.data.y}j
                {result.data.z !== 0 && ` + ${result.data.z}k`}
              </div>
              <div className="flex items-center gap-2 p-4 bg-white/70 rounded-lg">
                <span className="text-indigo-500">📍</span>
                <p className="text-sm text-gray-700 font-medium">
                  Evaluated at point (1, 1, 1)
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MultiCalcSolver;
