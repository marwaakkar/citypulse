<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class RegistrationController extends AbstractController
{
    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function register(
        Request $request,
        UserPasswordHasherInterface $hasher,
        ValidatorInterface $validator,
        EntityManagerInterface $em,
    ): JsonResponse {
        $data = $request->toArray();
        $password = (string) ($data['password'] ?? '');

        if (strlen($password) < 8) {
            return $this->json(['error' => 'Mot de passe : 8 caractères minimum.'], 422);
        }

        $user = (new User())
            ->setNom(trim((string) ($data['nom'] ?? '')))
            ->setEmail(trim((string) ($data['email'] ?? '')));
        $user->setPassword($hasher->hashPassword($user, $password));

        $errors = $validator->validate($user);
        if (count($errors) > 0) {
            return $this->json(['error' => $errors[0]->getMessage()], 422);
        }

        $em->persist($user);
        $em->flush();

        return $this->json([
            'id' => $user->getId(),
            'nom' => $user->getNom(),
            'email' => $user->getEmail(),
        ], 201);
    }
}