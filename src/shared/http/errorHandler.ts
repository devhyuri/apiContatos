import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
  }

  if (err instanceof ZodError) {
    const details = err.issues.map(i => ({ path: i.path, message: i.message }));
    return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "Dados inválidos.", details } });
  }

  // Erro genérico não mapeado
  if (process.env.NODE_ENV !== "production") console.error(err);
  return res.status(500).json({ error: { code: "INTERNAL_SERVER_ERROR", message: "Erro interno do servidor." } });
};
