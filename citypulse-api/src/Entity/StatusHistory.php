<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class StatusHistory
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Report $report;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    private User $user;

    #[ORM\Column(length: 20, enumType: ReportStatus::class)]
    private ReportStatus $ancienStatut;

    #[ORM\Column(length: 20, enumType: ReportStatus::class)]
    private ReportStatus $nouveauStatut;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $remarque;

    #[ORM\Column]
    private \DateTimeImmutable $changedAt;

    public function __construct(Report $report, User $user, ReportStatus $nouveau, ?string $remarque)
    {
        $this->report = $report;
        $this->user = $user;
        $this->ancienStatut = $report->getStatus();
        $this->nouveauStatut = $nouveau;
        $this->remarque = $remarque;
        $this->changedAt = new \DateTimeImmutable();
    }
}