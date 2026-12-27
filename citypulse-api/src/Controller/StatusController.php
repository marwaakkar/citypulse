<?php

namespace App\Controller;

use App\Entity\Report;
use App\Entity\ReportStatus;
use App\Entity\StatusHistory;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

class StatusController extends AbstractController
{
    #[Route('/api/reports/{id}/status', requirements: ['id' => '\d+'], methods: ['PATCH'])]
    #[IsGranted('ROLE_ADMIN')]
    public function status(int $id, Request $request, EntityManagerInterface $em): JsonResponse
    {
        $report = $em->find(Report::class, $id);
        if (!$report) {
            return $this->json(['error' => 'Signalement introuvable.'], 404);
        }

        $new = ReportStatus::tryFrom((string) ($request->toArray()['status'] ?? ''));
        $allowed = match ($report->getStatus()) {
            ReportStatus::EN_ATTENTE => [ReportStatus::VERIFIE, ReportStatus::REJETE],
            ReportStatus::VERIFIE => [ReportStatus::EN_COURS, ReportStatus::REJETE],
            ReportStatus::EN_COURS => [ReportStatus::RESOLU],
            default => [],
        };

        if (!in_array($new, $allowed, true)) {
            return $this->json(['error' => 'Changement de statut non autorisé.'], 422);
        }

        $em->persist(new StatusHistory($report, $this->getUser(), $new, null));
        $report->setStatus($new);
        $em->flush();

        return $this->json(['id' => $id, 'status' => $new->value]);
    }
}