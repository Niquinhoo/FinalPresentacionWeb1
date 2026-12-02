/**
 * Simulación: decide qué instancia serverless atiende cada GET.
 * El POST del ejemplo siempre escribe en la instancia 0 (A).
 *
 * @param requestNumber 0 en el primer GET, 1 en el segundo, etc.
 * @param instanceCount cantidad de instancias disponibles
 * @returns índice entre 0 e instanceCount - 1
 */
export function pickInstance(requestNumber: number, instanceCount: number): number {
  // TODO(human): elegir la estrategia de ruteo. Hoy todo GET cae en la instancia B.
  void requestNumber
  return 1 % instanceCount
}
