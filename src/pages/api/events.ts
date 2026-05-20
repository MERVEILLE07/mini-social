import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const events = await prisma.event.findMany({
        include: { participants: true },
        orderBy: { eventDate: 'asc' },
      });
      return res.status(200).json(events);
    } catch (error) {
      return res.status(500).json({ message: 'Erreur lors de la récupération.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { action, title, description, eventDate, deadline, eventId, userId } = req.body;

      // ACTION 1 : CRÉATION D'UN ÉVÉNEMENT
      if (action === 'createEvent') {
        if (!title || !description || !eventDate || !deadline) {
          return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
        }
        const newEvent = await prisma.event.create({
          data: {
            title,
            description,
            eventDate: new Date(eventDate),
            deadline: new Date(deadline),
          },
        });
        return res.status(201).json(newEvent);
      }

      // ACTION 2 : INSCRIPTION (PAR DÉFAUT SI PAS D'ACTION SPÉCIFIÉE)
      if (!eventId || !userId) {
        return res.status(400).json({ message: 'Données manquantes.' });
      }

      const event = await prisma.event.findUnique({ where: { id: eventId } });
      if (!event) return res.status(404).json({ message: 'Événement introuvable.' });

      if (new Date() > new Date(event.deadline)) {
        return res.status(400).json({ message: "La date limite d'inscription est dépassée !" });
      }

      const existingEnrollment = await prisma.eventParticipant.findUnique({
        where: { eventId_userId: { eventId, userId } },
      });

      if (existingEnrollment) {
        return res.status(400).json({ message: 'Déjà inscrit !' });
      }

      const enrollment = await prisma.eventParticipant.create({
        data: { eventId, userId },
      });
      return res.status(201).json(enrollment);

    } catch (error) {
      return res.status(500).json({ message: 'Erreur serveur.' });
    }
  }

  return res.status(405).json({ message: 'Méthode non autorisée' });
}