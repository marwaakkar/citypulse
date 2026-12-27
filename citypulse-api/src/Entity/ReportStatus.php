<?php

namespace App\Entity;

enum ReportStatus: string
{
    case EN_ATTENTE = 'EN_ATTENTE';
    case VERIFIE = 'VERIFIE';
    case EN_COURS = 'EN_COURS';
    case RESOLU = 'RESOLU';
    case REJETE = 'REJETE';
}