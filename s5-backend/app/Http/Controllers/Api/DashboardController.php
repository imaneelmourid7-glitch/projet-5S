<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $today = now()->toDateString();
        $auditsToday = Audit::where('date', $today)->get();
        
        $okCount = $auditsToday->sum('okCount');
        $nokCount = $auditsToday->sum('nokCount');
        $totalResponses = $okCount + $nokCount;
        $globalScore = $totalResponses > 0 ? round(($okCount / $totalResponses) * 5, 1) : 0;
        
        $bestSection = DB::table('audits')
            ->where('date', $today)
            ->select('auditorSection', DB::raw('AVG(compliancePercentage) as avg_score'))
            ->groupBy('auditorSection')
            ->orderByDesc('avg_score')
            ->first();

        $sections = [
            'Section CRA', 'Section WPA', 'Section PDB',
            'Section LOWDASH', 'Section EGR', 'Section ENGINE', 'Section Smalls+Nissan',
            'Opex Management', 'Engineering Management', 'Value Chain Management', 'Quality Management'
        ];
        
        $sectionPerformance = [];
        foreach ($sections as $section) {
            $sectionAudits = $auditsToday->where('auditorSection', $section);
            $perf = $sectionAudits->avg('compliancePercentage');
            $totalOk = $sectionAudits->sum('okCount');
            $totalQuestions = $sectionAudits->sum(function($a) {
                return $a->okCount + $a->nokCount;
            });

            $sectionPerformance[] = [
                'name' => $section,
                'score' => $perf ? round($perf) : 0,
                'count' => $sectionAudits->count(),
                'ok_count' => $totalOk,
                'total_count' => $totalQuestions,
            ];
        }

        $timelineData = DB::table('audits')
            ->where('date', '>=', now()->subDays(7)->toDateString())
            ->select('date', DB::raw('AVG(compliancePercentage) as avg_score'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $bestSectionData = collect($sectionPerformance)->sortByDesc('score')->first();

        return response()->json([
            'stats' => [
                'globalScore' => $globalScore,
                'auditsCount' => $auditsToday->count(),
                'bestSection' => $bestSectionData['name'] ?? 'N/A',
                'bestOk' => $bestSectionData['ok_count'] ?? 0,
                'bestTotal' => $bestSectionData['total_count'] ?? 0,
                'bestScore' => $bestSectionData['score'] ?? 0,
                'pendingCount' => count($sections) - $auditsToday->pluck('auditorSection')->unique()->count(),
            ],
            'sectionPerformance' => $sectionPerformance,
            'timeline' => $timelineData,
            'recentAudits' => $auditsToday->sortByDesc('created_at')->values(),
        ]);
    }
}
