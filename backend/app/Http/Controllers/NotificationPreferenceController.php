<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificationPreferenceController extends Controller
{
    /**
     * Get the authenticated user's notification preferences.
     */
    public function show(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'preferences' => [
                'email_notifications' => $user->email_notifications,
                'deadline_reminders' => $user->deadline_reminders,
                'upcoming_task_alerts' => $user->upcoming_task_alerts,
                'task_completion_notifications' => $user->task_completion_notifications,
            ],
        ]);
    }

    /**
     * Update the authenticated user's notification preferences.
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'email_notifications' => ['sometimes', 'boolean'],
            'deadline_reminders' => ['sometimes', 'boolean'],
            'upcoming_task_alerts' => ['sometimes', 'boolean'],
            'task_completion_notifications' => ['sometimes', 'boolean'],
        ]);

        $request->user()->fill($validated)->save();

        return response()->json([
            'message' => 'Notification preferences updated successfully.',
            'preferences' => [
                'email_notifications' => $request->user()->email_notifications,
                'deadline_reminders' => $request->user()->deadline_reminders,
                'upcoming_task_alerts' => $request->user()->upcoming_task_alerts,
                'task_completion_notifications' => $request->user()->task_completion_notifications,
            ],
        ]);
    }
}
