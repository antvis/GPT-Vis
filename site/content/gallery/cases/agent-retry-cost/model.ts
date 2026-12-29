export function retryRounds(firstFailure: number, persistentShare: number) {
  const persistent = firstFailure * persistentShare;
  const transientFailure = (firstFailure - persistent) / (1 - persistent);

  return [1, 2, 3].map((round) => {
    const transient = (firstFailure - persistent) * transientFailure ** (round - 1);
    const retries = 100 * (persistent + transient);
    const recovered = 100 * transient * (1 - transientFailure);
    return {
      round,
      retries,
      recovered,
      cost: recovered > 0 ? retries / recovered : null,
    };
  });
}
