import type { Request, Response, NextFunction } from "express";
import { CreateContactUseCase } from "../../application/usecases/CreateContactUseCase.js";
import { ListContactsUseCase } from "../../application/usecases/ListContactsUseCase.js";
import { GetContactUseCase } from "../../application/usecases/GetContactUseCase.js";
import { UpdateContactUseCase } from "../../application/usecases/UpdateContactUseCase.js";
import { DeleteContactUseCase } from "../../application/usecases/DeleteContactUseCase.js";

export class ContactController {
  constructor(
    private readonly createUC: CreateContactUseCase,
    private readonly listUC: ListContactsUseCase,
    private readonly getUC: GetContactUseCase,
    private readonly updateUC: UpdateContactUseCase,
    private readonly deleteUC: DeleteContactUseCase,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.createUC.execute(req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, perPage, search } = req.query as any;
      const result = await this.listUC.execute({ page, perPage, search });
      res.json(result);
    } catch (err) { next(err); }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.getUC.execute(req.params.id);
      res.json(result);
    } catch (err) { next(err); }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.updateUC.execute({ id: req.params.id, ...req.body });
      res.json(result);
    } catch (err) { next(err); }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.deleteUC.execute(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  };
}
