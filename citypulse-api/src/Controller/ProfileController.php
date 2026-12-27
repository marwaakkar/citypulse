<?php

namespace App\Controller;

use App\Entity\Report;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class ProfileController extends AbstractController
{
    #[Route('/api/me', methods: ['GET'])]
    public function me(EntityManagerInterface $em): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        return $this->json([
            'nom' => $user->getNom(),
            'email' => $user->getEmail(),
            'createdAt' => $user->getCreatedAt()->format(DATE_ATOM),
            'signalements' => $em->getRepository(Report::class)->count(['user' => $user]),
        ]);
    }
}