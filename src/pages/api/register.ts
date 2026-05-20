import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const { email, username, password, country, school } = req.body;

    // On vérifie que tous les champs requis sont bien présents
    if (!email || !username || !password || !country || !school) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Cet email ou pseudo est déjà utilisé.' });
    }

    // On crée l'utilisateur avec son pays et son école
    const newUser = await prisma.user.create({
      data: { email, username, password, country, school }
    });

    return res.status(201).json({ message: 'Inscription réussie !', user: { id: newUser.id, username: newUser.username } });
  } catch (error) {
    return res.status(500).json({ message: 'Erreur lors de l\'inscription.' });
  }
}