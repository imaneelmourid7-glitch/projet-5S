<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Audit extends Model
{
    protected $fillable = [
        'user_id',
        'auditorName',
        'auditorSection',
        'niveau',
        'lineNumber',
        'responses',
        'totalQuestions',
        'answeredQuestions',
        'okCount',
        'nokCount',
        'naCount',
        'compliancePercentage',
        'status',
        'date',
    ];

    protected $casts = [
        'responses' => 'array',
        'date' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
