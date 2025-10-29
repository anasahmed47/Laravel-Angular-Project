<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DailyUpdate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DailyUpdateController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return DailyUpdate::with('groups.tasks')->orderByDesc('date')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'date' => 'required|date',
            'total_hours' => 'nullable|string',
            'groups' => 'required|array',
        ]);

        DB::beginTransaction();
        try {
            $update = DailyUpdate::create([
                'date' => $data['date'],
                'total_hours' => $data['total_hours'] ?? null,
            ]);

            foreach ($data['groups'] as $index => $g) {
                $group = $update->groups()->create([
                    'title' => $g['title'] ?? '',
                    'hours' => $g['hours'] ?? null,
                    'minutes' => $g['minutes'] ?? null,
                    'sort_order' => $g['sort_order'] ?? $index,
                ]);

                foreach (($g['tasks'] ?? []) as $task) {
                    $group->tasks()->create(['description' => $task]);
                }
            }

            DB::commit();
            return response()->json($update->load('groups.tasks'), 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['error' => 'Could not save update', 'msg' => $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $update = DailyUpdate::with('groups.tasks')->findOrFail($id);
        return $update;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $data = $request->validate([
            'date' => 'required|date',
            'total_hours' => 'nullable|string',
            'groups' => 'required|array',
        ]);

        $update = DailyUpdate::findOrFail($id);

        DB::beginTransaction();
        try {
            $update->update([
                'date' => $data['date'],
                'total_hours' => $data['total_hours'] ?? null,
            ]);

            // Simple sync strategy: delete existing groups & tasks and recreate
            $update->groups()->delete();

            foreach ($data['groups'] as $index => $g) {
                $group = $update->groups()->create([
                    'title' => $g['title'] ?? '',
                    'hours' => $g['hours'] ?? null,
                    'minutes' => $g['minutes'] ?? null,
                    'sort_order' => $g['sort_order'] ?? $index,
                ]);

                foreach (($g['tasks'] ?? []) as $task) {
                    $group->tasks()->create(['description' => $task]);
                }
            }

            DB::commit();
            return response()->json($update->load('groups.tasks'));
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['error' => 'Could not update', 'msg' => $e->getMessage()], 500);
        }  
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $update = DailyUpdate::findOrFail($id);
        $update->delete();
        return response()->json(null, 204);
    }
}
