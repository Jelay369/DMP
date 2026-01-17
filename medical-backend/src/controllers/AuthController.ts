import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { identifiant, mot_de_passe } = req.body;

      if (!identifiant || !mot_de_passe) {
        return res.status(400).json({ error: 'Identifiant et mot de passe requis' });
      }

      const user = await UserModel.findByIdentifiant(identifiant);
      if (!user) {
        return res.status(401).json({ error: 'Identifiants incorrects' });
      }

      const validPassword = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
      if (!validPassword) {
        return res.status(401).json({ error: 'Identifiants incorrects' });
      }

      const token = jwt.sign(
        { id: user.id_utilisateur, type_profil: user.type_profil },
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );

      res.json({ 
        token, 
        user: { 
          id: user.id_utilisateur, 
          nom: user.nom, 
          prenom: user.prenom, 
          type_profil: user.type_profil,
          email: user.email,
          specialite: user.specialite
        } 
      });
    } catch (error) {
      console.error('Erreur login:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { identifiant, mot_de_passe, type_profil, nom, prenom, email, telephone, specialite } = req.body;

      if (!identifiant || !mot_de_passe || !type_profil || !nom || !prenom) {
        return res.status(400).json({ error: 'Champs obligatoires manquants' });
      }

      const existingUser = await UserModel.findByIdentifiant(identifiant);
      if (existingUser) {
        return res.status(409).json({ error: 'Identifiant déjà utilisé' });
      }

      const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

      const userId = await UserModel.create({
        identifiant,
        mot_de_passe: hashedPassword,
        type_profil,
        nom,
        prenom,
        email,
        telephone,
        specialite
      });

      res.status(201).json({ id: userId, message: 'Utilisateur créé avec succès' });
    } catch (error) {
      console.error('Erreur register:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}