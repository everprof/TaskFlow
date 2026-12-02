<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Notifications\TaskCompletedNotification;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Display all tasks belonging to the authenticated user.
     */
    public function index(Request $request)
    {
        $tasks = $request->user()
            ->tasks()
            ->latest()
            ->get();

        return response()->json([
            'tasks' => $tasks,
        ]);
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:100'],
            'priority' => ['sometimes', 'in:low,medium,high'],
            'status' => ['sometimes', 'in:pending,completed'],
            'due_date' => ['nullable', 'date'],
            'due_time' => ['nullable', 'date_format:H:i'],
        ]);

        if (($validated['status'] ?? 'pending') === 'completed') {
            $validated['completed_at'] = now();
        }

        $task = $request->user()->tasks()->create($validated);

        return response()->json([
            'message' => 'Task created successfully.',
            'task' => $task,
        ], 201);
    }

    /**
     * Display a specific task belonging to the authenticated user.
     */
    public function show(Request $request, string $id)
    {
        $task = $request->user()
            ->tasks()
            ->findOrFail($id);

        return response()->json([
            'task' => $task,
        ]);
    }

    /**
     * Update a task belonging to the authenticated user.
     */
    public function update(Request $request, string $id)
    {
        $task = $request->user()
            ->tasks()
            ->findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'priority' => ['sometimes', 'in:low,medium,high'],
            'status' => ['sometimes', 'in:pending,completed'],
            'due_date' => ['sometimes', 'nullable', 'date'],
            'due_time' => ['sometimes', 'nullable', 'date_format:H:i'],
        ]);

        // Check whether this is a new completion.
        $wasPending = $task->status === 'pending';

        $isBeingCompleted =
            ($validated['status'] ?? $task->status) === 'completed';

        if (array_key_exists('status', $validated)) {
            $validated['completed_at'] =
                $validated['status'] === 'completed' ? now() : null;
        }

        $task->update($validated);

        // Notify the task owner only when a pending task is completed.
        if (
            $wasPending &&
            $isBeingCompleted &&
            $request->user()->task_completion_notifications
        ) {
            $request->user()->notify(
                new TaskCompletedNotification($task->fresh())
            );
        }

        return response()->json([
            'message' => 'Task updated successfully.',
            'task' => $task->fresh(),
        ]);
    }

    /**
     * Delete a task belonging to the authenticated user.
     */
    public function destroy(Request $request, string $id)
    {
        $task = $request->user()
            ->tasks()
            ->findOrFail($id);

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully.',
        ]);
    }
}
