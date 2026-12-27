<?php

namespace App\Controller;

use App\Entity\Category;
use App\Entity\Report;
use App\Entity\StatusHistory;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/admin')]
#[IsGranted('ROLE_ADMIN')]
class AdminController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em) {}

    #[Route('/users', methods: ['GET'])]
    public function users(): JsonResponse
    {
        $users = $this->em->getRepository(User::class)->findBy([], ['nom' => 'ASC']);

        return $this->json(array_map(fn (User $u) => [
            'id' => $u->getId(),
            'nom' => $u->getNom(),
            'email' => $u->getEmail(),
            'role' => in_array('ROLE_ADMIN', $u->getRoles()) ? 'ROLE_ADMIN'
                : (in_array('ROLE_AGENT', $u->getRoles()) ? 'ROLE_AGENT' : 'ROLE_USER'),
        ], $users));
    }

    #[Route('/users/{id}', requirements: ['id' => '\d+'], methods: ['PATCH'])]
    public function changeRole(int $id, Request $request): JsonResponse
    {
        $user = $this->em->find(User::class, $id);
        $role = $request->toArray()['role'] ?? null;

        if (!$user || $user === $this->getUser()) {
            return $this->json(['error' => 'Modification impossible.'], 422);
        }
        if (!in_array($role, ['ROLE_USER', 'ROLE_AGENT', 'ROLE_ADMIN'], true)) {
            return $this->json(['error' => 'Rôle invalide.'], 422);
        }

        $user->setRoles($role === 'ROLE_USER' ? [] : [$role]);
        $this->em->flush();

        return $this->json(['id' => $id, 'role' => $role]);
    }

    #[Route('/users/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function deleteUser(int $id): JsonResponse
    {
        $user = $this->em->find(User::class, $id);

        if (!$user || $user === $this->getUser()) {
            return $this->json(['error' => 'Suppression impossible.'], 422);
        }
        if ($this->em->getRepository(StatusHistory::class)->count(['user' => $user]) > 0) {
            return $this->json(['error' => 'Ce compte a traité des signalements : changez plutôt son rôle.'], 409);
        }

        $this->em->remove($user);
        $this->em->flush();

        return $this->json(null, 204);
    }

    #[Route('/categories', methods: ['POST'])]
    public function addCategory(Request $request): JsonResponse
    {
        $nom = trim((string) ($request->toArray()['nom'] ?? ''));
        $repo = $this->em->getRepository(Category::class);

        if ($nom === '' || mb_strlen($nom) > 100 || $repo->findOneBy(['nom' => $nom])) {
            return $this->json(['error' => 'Nom vide, trop long ou déjà utilisé.'], 422);
        }

        $category = (new Category())->setNom($nom);
        $this->em->persist($category);
        $this->em->flush();

        return $this->json(['id' => $category->getId(), 'nom' => $nom], 201);
    }

    #[Route('/categories/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function deleteCategory(int $id): JsonResponse
    {
        $category = $this->em->find(Category::class, $id);

        if (!$category) {
            return $this->json(['error' => 'Catégorie introuvable.'], 404);
        }
        if ($this->em->getRepository(Report::class)->count(['category' => $category]) > 0) {
            return $this->json(['error' => 'Catégorie utilisée par des signalements.'], 409);
        }

        $this->em->remove($category);
        $this->em->flush();

        return $this->json(null, 204);
    }
}