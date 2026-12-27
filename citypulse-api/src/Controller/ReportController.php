<?php

namespace App\Controller;

use App\Entity\Category;
use App\Entity\Photo;
use App\Entity\Report;
use App\Entity\ReportStatus;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class ReportController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em) {}

    #[Route('/api/categories', methods: ['GET'])]
    public function categories(): JsonResponse
    {
        $items = $this->em->getRepository(Category::class)->findBy([], ['nom' => 'ASC']);

        return $this->json(array_map(
            fn (Category $c) => ['id' => $c->getId(), 'nom' => $c->getNom()],
            $items
        ));
    }

    #[Route('/api/reports', methods: ['GET'])]
    public function index(Request $request): JsonResponse
    {
        $criteria = [];
        if ($status = ReportStatus::tryFrom($request->query->getString('status'))) {
            $criteria['status'] = $status;
        }
        if ($category = $request->query->getInt('category')) {
            $criteria['category'] = $category;
        }
        // Un citoyen ne voit que ses propres signalements
        if (!$this->isGranted('ROLE_AGENT') || $request->query->getBoolean('mine')) {
            $criteria['user'] = $this->getUser();
        }

        $reports = $this->em->getRepository(Report::class)->findBy($criteria, ['createdAt' => 'DESC']);

        return $this->json(array_map(fn (Report $r) => $this->toArray($r, $request), $reports));
    }

    #[Route('/api/reports/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(int $id, Request $request): JsonResponse
    {
        $report = $this->em->find(Report::class, $id);
        if (!$report || ($report->getUser() !== $this->getUser() && !$this->isGranted('ROLE_AGENT'))) {
            return $this->json(['error' => 'Signalement introuvable.'], 404);
        }

        return $this->json($this->toArray($report, $request));
    }

    #[Route('/api/reports', methods: ['POST'])]
    public function create(Request $request, ValidatorInterface $validator): JsonResponse
    {
        $data = $request->request;

        $report = (new Report())
            ->setUser($this->getUser())
            ->setCategory($this->em->find(Category::class, (int) $data->get('category')))
            ->setTitre(trim($data->getString('titre')))
            ->setDescription(trim($data->getString('description')))
            ->setLatitude($data->getString('latitude'))
            ->setLongitude($data->getString('longitude'))
            ->setAdresse($data->getString('adresse') ?: null);

        $errors = $validator->validate($report);
        if (count($errors) > 0) {
            return $this->json(['error' => $errors[0]->getMessage()], 422);
        }

        $file = $request->files->get('photo');
if (!$file) {
    return $this->json(['error' => 'La photo est obligatoire.'], 422);
}

$errors = $validator->validate($file, new Assert\Image(
    maxSize: '5M',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
));
if (count($errors) > 0) {
    return $this->json(['error' => $errors[0]->getMessage()], 422);
}

$name = bin2hex(random_bytes(16)) . '.' . $file->guessExtension();
$file->move($this->getParameter('kernel.project_dir') . '/public/uploads', $name);
$report->addPhoto((new Photo())->setChemin($name));

        $this->em->persist($report);
        $this->em->flush();

        return $this->json($this->toArray($report, $request), 201);
    }

    private function toArray(Report $r, Request $request): array
    {
        $base = $request->getSchemeAndHttpHost() . '/uploads/';

        return [
            'id' => $r->getId(),
            'titre' => $r->getTitre(),
            'description' => $r->getDescription(),
            'latitude' => (float) $r->getLatitude(),
            'longitude' => (float) $r->getLongitude(),
            'adresse' => $r->getAdresse(),
            'status' => $r->getStatus()->value,
            'createdAt' => $r->getCreatedAt()->format(DATE_ATOM),
            'category' => ['id' => $r->getCategory()->getId(), 'nom' => $r->getCategory()->getNom()],
            'auteur' => $r->getUser()->getNom(),
            'photos' => array_map(fn (Photo $p) => $base . $p->getChemin(), $r->getPhotos()->toArray()),
        ];
    }
}