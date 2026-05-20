import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // On accepte uniquement les requêtes de type POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const { email, password } = req.body;

    // 1. Chercher l'utilisateur par son email
    const user = await prisma.user.findUnique({
      where: { email: email },
    });

    // 2. Si l'utilisateur n'existe pas ou si le mot de passe ne correspond pas
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    // 3. Si tout est bon, on renvoie les infos de l'utilisateur (sauf le mot de passe par sécurité)
    return res.status(200).json({
      message: 'Connexion réussie !',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
}