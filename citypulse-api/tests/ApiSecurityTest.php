<?php

namespace App\Tests;

use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class ApiSecurityTest extends WebTestCase
{
    public function testAccesRefuseSansToken(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/reports');

        $this->assertResponseStatusCodeSame(401);
    }

    public function testMotDePasseTropCourt(): void
    {
        $client = static::createClient();
        $client->jsonRequest('POST', '/api/register', [
            'nom' => 'Test', 'email' => 'court@mail.com', 'password' => '123',
        ]);

        $this->assertResponseStatusCodeSame(422);
    }

    public function testCitoyenNePeutPasChangerUnStatut(): void
    {
        $client = $this->citoyen();
        $client->jsonRequest('PATCH', '/api/reports/1/status', ['status' => 'VERIFIE']);

        $this->assertResponseStatusCodeSame(403);
    }

    public function testCitoyenNAccedePasALAdministration(): void
    {
        $client = $this->citoyen();
        $client->request('GET', '/api/admin/users');

        $this->assertResponseStatusCodeSame(403);
    }

    // Inscrit un nouveau citoyen et le connecte
    private function citoyen(): KernelBrowser
    {
        $client = static::createClient();
        $compte = ['email' => uniqid() . '@mail.com', 'password' => 'motdepasse123'];

        $client->jsonRequest('POST', '/api/register', $compte + ['nom' => 'Citoyen']);
        $this->assertResponseStatusCodeSame(201);

        $client->jsonRequest('POST', '/api/login', $compte);
        $token = json_decode($client->getResponse()->getContent(), true)['token'];
        $client->setServerParameter('HTTP_AUTHORIZATION', 'Bearer ' . $token);

        return $client;
    }
}