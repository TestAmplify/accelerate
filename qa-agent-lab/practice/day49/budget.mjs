// Reserve the maximum estimated cost before each attempt, even for a 503.
// The maintainer supplies a conservative ceiling for both input and output rates.
export function budgetedFetch({transport, pricePerMillion, onAttempt, pause, budgetCents = 5}) {
  let reservedCents = 0;
  let attempts = 0;
  return async (url, options) => {
    const body = JSON.parse(options.body);
    body.max_tokens = 600;
    const bytes = Buffer.byteLength(JSON.stringify(body));
    if (bytes > 16000) throw new Error('Request exceeds the classroom input limit.');
    if (!(Number.isFinite(pricePerMillion) && pricePerMillion > 0)) throw new Error('Configure a model rate ceiling first.');
    const cents = (bytes + 512 + body.max_tokens) * pricePerMillion / 10000;
    while (attempts < 2) {
      if (reservedCents + cents > budgetCents) throw new Error('Per-run cost budget reached.');
      reservedCents += cents;
      attempts++;
      onAttempt({attempt:attempts, reservedCents});
      const response = await transport(url,{...options,body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
      if (attempts === 2 || ![429,502,503,504].includes(response.status)) return response;
      await response.body?.cancel();
      await pause(1000);
    }
    throw new Error('Two-attempt limit reached.');
  };
}
