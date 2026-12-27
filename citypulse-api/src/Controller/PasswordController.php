<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

class PasswordController extends AbstractController
{
    private const FRONT_URL = 'http://localhost:5173';

    public function __construct(private EntityManagerInterface $em) {}

    #[Route('/api/forgot-password', methods: ['POST'])]
    public function forgot(
        Request $request,
        MailerInterface $mailer,
        #[Autowire('%kernel.environment%')] string $env,
        #[Autowire('%kernel.project_dir%')] string $dir,
    ): JsonResponse {
        $email = trim((string) ($request->toArray()['email'] ?? ''));
        $user = $this->em->getRepository(User::class)->findOneBy(['email' => $email]);

        if ($user) {
            $token = bin2hex(random_bytes(32));
            $user->setResetToken(hash('sha256', $token), new \DateTimeImmutable('+30 minutes'));
            $this->em->flush();

            $link = self::FRONT_URL . '/reinitialiser?token=' . $token;

            // En développement seulement : le lien est aussi écrit dans un fichier
            if ($env === 'dev') {
                file_put_contents($dir . '/var/reset-link.txt', $link);
            }

            try {
                $mailer->send((new Email())
                    ->from('CityPulse <citypulse605@gmail.com>')
                    ->to($user->getEmail())
                    ->subject('CityPulse : réinitialisation du mot de passe')
                    ->text("Cliquez sur ce lien (valable 30 minutes) :\n" . $link));
            } catch (TransportExceptionInterface $e) {
                error_log($e->getMessage());
            }
        }

        // Même réponse dans tous les cas, pour ne pas révéler quels emails existent
        return $this->json(['message' => 'Si un compte existe avec cet email, un lien a été envoyé.']);
    }

    #[Route('/api/reset-password', methods: ['POST'])]
    public function reset(Request $request, UserPasswordHasherInterface $hasher): JsonResponse
    {
        $data = $request->toArray();
        $password = (string) ($data['password'] ?? '');

        if (strlen($password) < 8) {
            return $this->json(['error' => 'Mot de passe : 8 caractères minimum.'], 422);
        }

        $user = $this->em->getRepository(User::class)
            ->findOneBy(['resetTokenHash' => hash('sha256', (string) ($data['token'] ?? ''))]);

        if (!$user || $user->getResetExpiresAt() < new \DateTimeImmutable()) {
            return $this->json(['error' => 'Lien invalide ou expiré.'], 422);
        }

        $user->setPassword($hasher->hashPassword($user, $password));
        $user->setResetToken(null, null);
        $this->em->flush();

        return $this->json(['message' => 'Mot de passe modifié.']);
    }
}