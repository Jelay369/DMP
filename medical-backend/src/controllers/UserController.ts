import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { UserModel } from '../models/User';

export class UserController {
  static async getAll(req: AuthRequest, res: Response) {
    try {
      const users = await UserModel.getAll();
      res.json(users);
    } catch (error) {
      console.error('Erreur getAll:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const user = await UserModel.findById(id);

      if (!user) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      res.json(user);
    } catch (error) {
      console.error('Erreur getById:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByType(req: AuthRequest, res: Response) {
    try {
      const { type } = req.params;
      const users = await UserModel.getByType(type.toString());
      res.json(users);
    } catch (error) {
      console.error('Erreur getByType:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const updated = await UserModel.update(id, req.body);

      if (!updated) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      res.json({ message: 'Utilisateur mis à jour' });
    } catch (error) {
      console.error('Erreur update:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async delete(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const deleted = await UserModel.delete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      res.json({ message: 'Utilisateur désactivé' });
    } catch (error) {
      console.error('Erreur delete:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}