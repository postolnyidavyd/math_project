import styles from "./App.module.css";
import { useMemo, useState } from "react";
import {
    computeAllForLetters,
    computeAllForNumbers,
    computeAllForWords,
} from "./utils/calculation.js";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import DataInput from "./DataInput.jsx";

const MOMENT_ORDERS = [1, 2, 3, 4];

function App() {
  const [values, setValues] = useState([1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 6]);
  const [isNumbers, setIsNumbers] = useState(true);
  const [isRelativePoligon, setIsRelativePoligon] = useState(false);
  const [characteristicFn, setCharacteristicFn] = useState(null);
  const [letterType, setLetterType] = useState(null);
  const handleCompute = ({
    values,
    isNumbers,
    characteristicFn,
    letterType,
  }) => {
    setValues(values);
    setIsNumbers(isNumbers);
    setCharacteristicFn(() => characteristicFn);
    setLetterType(letterType);
  };

  const {
    variationSeries,
    frequencyDistribution,
    relativeFrequencyDistribution,
    cumulativeFrequencyDistribution,
    relativeCumulativeFrequencyDistribution,
    empirical,
    characteristics,
    keyLabel, // ← нове
  } = useMemo(() => {
    if (isNumbers) return computeAllForNumbers(values);
    if (letterType) return computeAllForLetters(values, letterType);
    return computeAllForWords(values, characteristicFn);
  }, [values, isNumbers, characteristicFn, letterType]);

  const empiricalChartData = useMemo(() => {
    const result = [];
    const first = relativeCumulativeFrequencyDistribution[0];
    const last = relativeCumulativeFrequencyDistribution.at(-1);

    // лівий хвіст
    result.push({ x: first.key - 1, y: 0 });
    result.push({ x: first.key, y: 0 });
    result.push({ x: first.key, y: null });

    relativeCumulativeFrequencyDistribution.forEach(
      ({ key, relativeCumulativeFrequency }, i) => {
        const next = relativeCumulativeFrequencyDistribution[i + 1];
        result.push({ x: key, y: relativeCumulativeFrequency });
        if (next) {
          result.push({ x: next.key, y: relativeCumulativeFrequency });
          result.push({ x: next.key, y: null });
        }
      },
    );

    // правий хвіст
    result.push({ x: last.key, y: null });
    result.push({ x: last.key, y: 1 });
    result.push({ x: last.key + 1, y: 1 });

    return result;
  }, [relativeCumulativeFrequencyDistribution]);

  const length = values.length;

  return (
    <main className={styles.main}>
      {/* Заголовок */}
      <header className={styles.header}>
        <h1 className={styles.title}>Статистичний аналіз</h1>
        <p className={styles.subtitle}>
          n = {length} · режим: {isNumbers ? "числа" : "слова"}
        </p>
      </header>
      <DataInput onCompute={handleCompute} />
      {/* Варіаційний ряд */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>1 · Варіаційний ряд</h2>
        <div className={styles.variationRow}>
          {variationSeries.map((val, i) => (
            <span key={i} className={styles.variationItem}>
              {String(val)}
            </span>
          ))}
        </div>
      </section>

      {/* Статистичний розподіл */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>2 · Статистичний розподіл</h2>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>xᵢ</th>
                <th>nᵢ (частота)</th>
                <th>wᵢ (відн. частота)</th>
                <th>Nᵢ (накоп.)</th>
                <th>Wᵢ (відн. накоп.)</th>
              </tr>
            </thead>
            <tbody>
              {frequencyDistribution.map(({ key, frequency }, i) => (
                <tr key={key}>
                  <td>{keyLabel ? keyLabel(key) : String(key)}</td>
                  <td>{frequency}</td>
                  <td>
                    {relativeFrequencyDistribution[i].relativeFrequency.toFixed(
                      4,
                    )}
                  </td>
                  <td>
                    {cumulativeFrequencyDistribution[i].cumulativeFrequency}
                  </td>
                  <td>
                    {relativeCumulativeFrequencyDistribution[
                      i
                    ].relativeCumulativeFrequency.toFixed(4)}
                  </td>
                </tr>
              ))}
              {/* Підсумковий рядок */}
              <tr>
                <td>Σ</td>
                <td>{length}</td>
                <td>1.00</td>
                <td>—</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Полігон частот (графік) */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>3 · Полігон частот</h2>
        <div className={styles.chartPlaceholder}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={
                isRelativePoligon
                  ? relativeFrequencyDistribution
                  : frequencyDistribution
              }
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="key"
                tick={{ fill: "#6b7280" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
              />
              <Line
                type="linear"
                dataKey={isRelativePoligon ? "relativeFrequency" : "frequency"}
                name={
                  isRelativePoligon ? "Відносна частота" : "Абсолютна частота"
                }
                stroke="#484b52"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className={styles.controls}>
          <button
            className={`${styles.btn} ${!isRelativePoligon ? styles.btnActive : ""}`}
            onClick={() => setIsRelativePoligon(false)}
          >
            Абсолютні частоти
          </button>
          <button
            className={`${styles.btn} ${isRelativePoligon ? styles.btnActive : ""}`}
            onClick={() => setIsRelativePoligon(true)}
          >
            Відносні частоти
          </button>
        </div>
      </section>

      {/* Емпірична функція */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>4 · Емпірична функція розподілу</h2>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Умова</th>
                <th>F(x)</th>
              </tr>
            </thead>
            <tbody>
              {empirical.map(({ from, to, value }, i) => (
                <tr key={i}>
                  <td>
                    {
                      from === null
                        ? `x < ${to}` // було: x ≤ ${to}
                        : to === null
                          ? `x ≥ ${from}` // було: x > ${from}
                          : `${from} ≤ x < ${to}` // було: ${from} < x ≤ ${to}
                    }
                  </td>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Графік емпіричної функції */}
        <div className={styles.chartPlaceholder}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={empiricalChartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />
              <XAxis
                dataKey="x"
                type="number"
                domain={["dataMin", "dataMax"]}
                ticks={relativeCumulativeFrequencyDistribution.map(
                  (d) => d.key,
                )}
                tickFormatter={keyLabel ?? undefined}
                tick={{ fill: "#6b7280" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                domain={[0, 1]}
              />
              <Line
                type="linear"
                dataKey="y"
                stroke="#484b52"
                strokeWidth={3}
                dot={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Числові характеристики */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>5 · Числові характеристики</h2>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Мода (Mo)</span>
            <span className={styles.statValue}>{characteristics.mode}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Медіана (Me)</span>
            <span className={styles.statValue}>{characteristics.median}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Середнє (x̄)</span>
            <span className={styles.statValue}>{characteristics.mean}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Дисперсія D(X)</span>
            <span className={styles.statValue}>{characteristics.variance}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Ст. відхилення (σ)</span>
            <span className={styles.statValue}>{characteristics.stdDev}</span>
          </div>
        </div>

        {/* Початкові моменти */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Початкові моменти μₖ</h3>
          <div className={styles.momentsRow}>
            {MOMENT_ORDERS.map((k) => (
              <div key={k} className={styles.momentBadge}>
                <span className={styles.momentOrder}>μ{k} =</span>
                <span className={styles.momentVal}>
                  {characteristics.initialMoment(k).toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
