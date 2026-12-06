/** Os dados não puderam ser lidos agora (rede, tempo esgotado, servidor fora do ar). */
export class DataUnavailableError extends Error {
  override readonly name = 'DataUnavailableError';
}

/** O recurso pedido não existe (por exemplo, um município fora da base). */
export class NotFoundError extends Error {
  override readonly name = 'NotFoundError';
}

/** Resposta de erro que não se encaixa nas duas acima. */
export class UnexpectedResponseError extends Error {
  override readonly name = 'UnexpectedResponseError';
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
