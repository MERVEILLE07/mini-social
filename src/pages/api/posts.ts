import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const posts = await prisma.post.findMany({
        include: {
          author: { select: { username: true } },
          comments: {
            include: {
              author: { select: { username: true } }
            },
            orderBy: { createdAt: 'asc' } // Les commentaires les plus anciens en premier
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json(posts);
    } catch (error) {
      return res.status(500).json({ message: 'Erreur lors de la récupération du fil.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { content, userId, mediaUrl } = req.body;

      if (!content || !userId) {
        return res.status(400).json({ message: 'Contenu ou ID utilisateur manquant.' });
      }

      const newPost = await prisma.post.create({
        data: {
          content,
          userId,
          mediaUrl: mediaUrl || null // Enregistre l'URL du média s'il existe
        },
        include: {
          author: { select: { username: true } },
          comments: true
        }
      });

      return res.status(201).json(newPost);
    } catch (error) {
      return res.status(500).json({ message: 'Erreur lors de la publication.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { postId, userId } = req.query;
      if (!postId || !userId) return res.status(400).json({ message: 'Paramètres manquants.' });

      const post = await prisma.post.findUnique({ where: { id: String(postId) } });
      if (!post) return res.status(404).json({ message: 'Publication introuvable.' });
      if (post.userId !== String(userId)) return res.status(403).json({ message: 'Action non autorisée.' });

      await prisma.post.delete({ where: { id: String(postId) } });
      return res.status(200).json({ message: 'Publication supprimée !' });
    } catch (error) {
      return res.status(500).json({ message: 'Erreur lors de la suppression.' });
    }
  }

  return res.status(405).json({ message: 'Méthode non autorisée' });
}