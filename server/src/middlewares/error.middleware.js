export function notFoundMiddleware(_request, response) {
  response.status(404).json({ status: 'error', message: 'Rota não encontrada.' })
}

export function errorMiddleware(error, _request, response, next) {
  if (response.headersSent) return next(error)

  let status = 500
  let message = 'Erro interno do servidor.'

  if (error.code === 'CORS_ORIGIN_DENIED') {
    status = 403
    message = 'Origem não autorizada.'
  } else if (error.type === 'entity.too.large') {
    status = 413
    message = 'Corpo da requisição excede o limite permitido.'
  } else if (error.type === 'entity.parse.failed') {
    status = 400
    message = 'JSON inválido.'
  } else if (error.type === 'encoding.unsupported' || error.type === 'charset.unsupported') {
    status = 415
    message = 'Codificação não suportada.'
  }

  response.status(status).json({ status: 'error', message })
}
