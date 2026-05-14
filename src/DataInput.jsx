import { useState } from "react";
import styles from "./DataInput.module.css";

const CHARACTERISTICS = {
    length: {
        label: "Довжина слова",
        fn: (w) => w.length,
    },
    vowels: {
        label: "Кількість голосних",
        fn: (w) => (w.match(/[аеєиіїоуюяaeiou]/gi) ?? []).length,
    },
    consonants: {
        label: "Кількість приголосних",
        fn: (w) => (w.match(/[бвгґджзйклмнпрстфхцчшщ]/gi) ?? []).length,
    },
};

function DataInput({ onCompute }) {
    const [rawInput, setRawInput] = useState("1 2 2 3 3 3 4 4 4 4 5 5 6");
    const [mode, setMode] = useState("numbers");
    const [characteristic, setCharacteristic] = useState("length");
    const [error, setError] = useState(null);

    const handleCompute = () => {
        setError(null);
        const parsed = rawInput.trim().split(/[\s,]+/).filter(Boolean);

        if (parsed.length < 2) {
            setError("Введіть щонайменше 2 значення");
            return;
        }

        if (mode === "numbers") {
            const numbers = parsed.map(Number);
            if (numbers.some(isNaN)) {
                setError("Всі значення мають бути числами");
                return;
            }
            onCompute({ values: numbers, isNumbers: true, characteristicFn: null });
        } else {
            onCompute({
                values: parsed,
                isNumbers: false,
                characteristicFn: CHARACTERISTICS[characteristic].fn,
            });
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.modeRow}>
                <button
                    className={`${styles.modeBtn} ${mode === "numbers" ? styles.modeBtnActive : ""}`}
                    onClick={() => setMode("numbers")}
                >
                    Числа
                </button>
                <button
                    className={`${styles.modeBtn} ${mode === "words" ? styles.modeBtnActive : ""}`}
                    onClick={() => setMode("words")}
                >
                    Слова
                </button>
            </div>

            <div className={styles.inputGroup}>
                <label className={styles.label}>
                    {mode === "numbers"
                        ? "Введіть числа через пробіл або кому"
                        : "Введіть слова через пробіл або кому"}
                </label>
                <textarea
                    className={styles.textarea}
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    placeholder={mode === "numbers" ? "1 2 3 4 5..." : "кіт пес вовк..."}
                    rows={3}
                />
            </div>

            {mode === "words" && (
                <div className={styles.inputGroup}>
                    <label className={styles.label}>Ознака</label>
                    <div className={styles.characteristicRow}>
                        {Object.entries(CHARACTERISTICS).map(([key, { label }]) => (
                            <button
                                key={key}
                                className={`${styles.charBtn} ${characteristic === key ? styles.charBtnActive : ""}`}
                                onClick={() => setCharacteristic(key)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {error && <p className={styles.error}>{error}</p>}

            <button className={styles.computeBtn} onClick={handleCompute}>
                Розрахувати
            </button>
        </div>
    );
}

export default DataInput;