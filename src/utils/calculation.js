export const buildStatisticCharacteristic = (numbers) => {
  const length = numbers.length;
  const frequencyMap = new Map();
  numbers.forEach((num) => {
    frequencyMap.set(num, (frequencyMap.get(num) ?? 0) + 1);
  });

  // Варіаційний ряд
  const variationSeries = [...numbers].sort((a, b) => a - b);

  // Відсортовані ключі для правильного порядку елементів в розподілах
  const sortedKeys = [...frequencyMap.keys()].sort((a, b) => a - b);

  // Статичний розподіл
  const frequencyDistribution = sortedKeys.map((key) => ({
    key,
    frequency: frequencyMap.get(key),
  }));

  // Статистичний розподіл відносної частоти
  const relativeFrequencyDistribution = sortedKeys.map((key) => ({
    key,
    relativeFrequency: frequencyMap.get(key) / length,
  }));

  // Розподіл накопичуваної частоти
  let cumulativeSum = 0;

  const cumulativeFrequencyDistribution = sortedKeys.map((key) => {
    const currentSum = cumulativeSum;
    cumulativeSum += frequencyMap.get(key);
    return {
      key,
      cumulativeFrequency: currentSum,
    };
  });

  //Розподіл відносної накопичуваної частоти
  cumulativeSum = 0;

  const relativeCumulativeFrequencyDistribution = sortedKeys.map((key) => {
    cumulativeSum += frequencyMap.get(key);
    return {
      key,
      relativeCumulativeFrequency: +(cumulativeSum / length),
    };
  });

  return {
    variationSeries,
    frequencyDistribution, // також дані для полігону частот
    relativeFrequencyDistribution,
    cumulativeFrequencyDistribution,
    relativeCumulativeFrequencyDistribution,
  };
};

const buildEmpiricalDistribution = (relativeFrequencyDistribution) => {
  let cumulative = 0;

  const segments = relativeFrequencyDistribution.map(
    ({ key, relativeFrequency }, index) => {
      cumulative += relativeFrequency;
      const next = relativeFrequencyDistribution[index + 1];
      return {
        from: key,
        to: next ? next.key : null,
        value: +cumulative.toFixed(4),
      };
    },
  );

  return [{ from: null, to: segments[0].from, value: 0 }, ...segments];
};

export const buildNumericalCharacteristics = (
  frequencyDistribution,
  length,
) => {
  // Мода(найбільшою частотою)
  const mode = frequencyDistribution.reduce((max, curr) =>
    curr.frequency > max.frequency ? curr : max,
  ).key;

  // Медіана (частота n/2)
  let cumulative = 0;
  let median = null;
  for (const { key, frequency } of frequencyDistribution) {
    cumulative += frequency;
    if (cumulative >= length / 2 && median === null) {
      median = key;
    }
  }

  // Середнє
  const mean =
    (1 / length) *
    frequencyDistribution.reduce(
      (sum, { key, frequency }) => sum + key * frequency,
      0,
    );

  // Дисперсія:
  const dispertion =
    (1 / length) *
    frequencyDistribution.reduce(
      (sum, { key, frequency }) => sum + Math.pow(key - mean, 2) * frequency,
      0,
    );

  // Скв
  const stdDev = Math.sqrt(dispertion);

  // Початковий момент k-го порядку
  const initialMoment = (k) =>
    (1 / length) *
    frequencyDistribution.reduce(
      (sum, { key, frequency }) => sum + Math.pow(key, k) * frequency,
      0,
    );

  return {
    mode,
    median,
    mean: +mean.toFixed(4),
    variance: +dispertion.toFixed(4),
    stdDev: +stdDev.toFixed(4),
    initialMoment, // викликати як initialMoment(2), initialMoment(3) тощо
  };
};

export const computeAllForNumbers = (numbers) => {
  const stat = buildStatisticCharacteristic(numbers);
  const empirical = buildEmpiricalDistribution(
    stat.relativeFrequencyDistribution,
  );
  const characteristics = buildNumericalCharacteristics(
    stat.frequencyDistribution,
    numbers.length,
  );

  return { ...stat, empirical, characteristics };
};

export const computeAllForWords = (words, characteristicFn) => {
  const variationSeries = [...words].sort(
    (a, b) => characteristicFn(a) - characteristicFn(b),
  );

  const numbers = words.map(characteristicFn);
  const stat = buildStatisticCharacteristic(numbers);
  const empirical = buildEmpiricalDistribution(
    stat.relativeFrequencyDistribution,
  );
  const characteristics = buildNumericalCharacteristics(
    stat.frequencyDistribution,
    numbers.length,
  );

  return {
    ...stat,
    variationSeries, // перекриває числовий варіаційний ряд використовуючи наш на основі слів
    empirical,
    characteristics,
  };
};

const UKRAINIAN_ALPHABET = [
    'а', 'б', 'в', 'г', 'ґ', 'д', 'е', 'є',
    'ж', 'з', 'и', 'і', 'ї', 'й', 'к', 'л',
    'м', 'н', 'о', 'п', 'р', 'с', 'т', 'у',
    'ф', 'х', 'ц', 'ч', 'ш', 'щ', 'ь', 'ю',
    'я'
];
const UKRAINIAN_VOWELS    = ['а','е','є','и','і','ї','о','у','ю','я'];
const UKRAINIAN_CONSONANTS = [
    'б','в','г','ґ','д','ж','з','й',
    'к','л','м','н','п','р','с','т',
    'ф','х','ц','ч','ш','щ',
];

export const computeAllForLetters = (words, letterType) => {
    const alphabet = letterType === 'letters' ? UKRAINIAN_ALPHABET : letterType === "vowels" ? UKRAINIAN_VOWELS : UKRAINIAN_CONSONANTS;
    const text = words.join('').toLowerCase();
    const letters = [...text].filter(c => alphabet.includes(c));

    // Варіаційний ряд
    const variationSeries = [...letters].sort(
        (a, b) => alphabet.indexOf(a) - alphabet.indexOf(b),
    );

    // Вся математика по індексах
    const indices = letters.map(l => alphabet.indexOf(l));
    const stat = buildStatisticCharacteristic(indices);
    const empirical = buildEmpiricalDistribution(stat.relativeFrequencyDistribution);
    const characteristics = buildNumericalCharacteristics(
        stat.frequencyDistribution,
        indices.length,
    );

    // перетворення ключів назад в цифри
    const keyLabel = (i) => alphabet[i] ?? String(i);

    return {
        ...stat,
        variationSeries,
        empirical,
        characteristics: {
            ...characteristics,
            mode:   keyLabel(characteristics.mode),
            median: keyLabel(characteristics.median),
        },
        keyLabel,
    };
};