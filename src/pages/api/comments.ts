import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Ajouter un commentaire (POST)
  if (req.method === 'POST') {
    try {
      const { content, postId, userId } = req.body;

      if (!content || !postId || !userId) {
        return res.status(400).json({ message: 'Champs manquants.' });
      }

      const newComment = await prisma.comment.create({
        data: { content, postId, userId },
        include: {
          author: { select: { username: true } }
        }
      });

      return res.status(201).json(newComment);
    } catch (error) {
      return res.status(500).json({ message: 'Erreur lors de l\'ajout du commentaire.' });
    }
  }

  return res.status(405).json({ message: 'Méthode non autorisée' });
}