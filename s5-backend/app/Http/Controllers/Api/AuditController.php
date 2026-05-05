<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuditController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'niveau'    => 'required|string',
            'section'   => 'required|string',
            'ligne'     => 'nullable|integer',
            'responses' => 'required|array',
        ]);

        $responses = $validated['responses'];
        $okCount   = 0;
        $nokCount  = 0;
        $naCount   = 0;

        foreach ($responses as $r) {
            $resp = is_array($r) ? ($r['response'] ?? '') : $r;
            if ($resp === 'OK')     $okCount++;
            if ($resp === 'NON OK') $nokCount++;
            if ($resp === 'NA')     $naCount++;
        }

        $denominator   = $okCount + $nokCount;
        $compliancePct = $denominator > 0 ? round(($okCount / $denominator) * 100) : 0;

        $audit = Audit::create([
            'user_id'             => Auth::id(),
            'auditorName'         => Auth::user()->name,
            'responses'           => $responses,
            'totalQuestions'      => count($responses),
            'answeredQuestions'   => count($responses),
            'okCount'             => $okCount,
            'nokCount'            => $nokCount,
            'naCount'             => $naCount,
            'auditorSection'      => $validated['section'],
            'compliancePercentage'=> $compliancePct,
            'status'              => ($nokCount === 0 && $okCount > 0) ? 'Conforme' : 'Non Conforme',
            'niveau'              => $validated['niveau'],
            'lineNumber'          => $validated['ligne'] ?? null,
            'date'                => now()->toDateString(),
        ]);

        return response()->json($audit);
    }

    public function index()
    {
        return response()->json(
            Audit::with('user')->orderBy('created_at', 'desc')->get()
        );
    }

    public function show($id)
    {
        $audit = Audit::findOrFail($id);
        return response()->json($audit);
    }
}
