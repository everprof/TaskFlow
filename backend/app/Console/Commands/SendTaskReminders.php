<?php

namespace App\Console\Commands;

use App\Models\Task;
use App\Notifications\TaskDeadlineNotification;
use App\Notifications\UpcomingTaskNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class SendTaskReminders extends Command
{
    protected $signature = 'app:send-task-reminders';

    protected $description = 'Send upcoming task and deadline reminders';

    public function handle(): int
    {
        $now = now();

        $tasks = Task::with('user')
            ->where('status', 'pending')
            ->whereNotNull('due_date')
            ->whereHas('user')
            ->get();

        $upcomingSent = 0;
        $deadlineSent = 0;

        foreach ($tasks as $task) {
            $user = $task->user;

            if (! $user) {
                continue;
            }

            $deadline = Carbon::parse(
                $task->due_date->format('Y-m-d').' '.($task->due_time ?? '23:59:00'),
                config('app.timezone')
            );

            $upcomingWindowStart = $now->copy()->addHours(24);
            $upcomingWindowEnd = $upcomingWindowStart->copy()->addMinute();

            // Upcoming task reminder.
            if (
                $user->upcoming_task_alerts &&
                ! $task->upcoming_reminder_sent_at
            ) {
                $alreadyNotified = $user->notifications()
                    ->where('type', UpcomingTaskNotification::class)
                    ->where('data->task_id', $task->id)
                    ->exists();

                if ($alreadyNotified) {
                    $task->forceFill([
                        'upcoming_reminder_sent_at' => now(),
                    ])->save();
                } elseif (
                    $deadline->betweenIncluded(
                        $upcomingWindowStart,
                        $upcomingWindowEnd
                    )
                ) {
                    $user->notify(new UpcomingTaskNotification($task));

                    $task->forceFill([
                        'upcoming_reminder_sent_at' => now(),
                    ])->save();

                    $upcomingSent++;
                }
            }

            // Task deadline reminder.
            if (
                $user->deadline_reminders &&
                ! $task->deadline_reminder_sent_at
            ) {
                $alreadyNotified = $user->notifications()
                    ->where('type', TaskDeadlineNotification::class)
                    ->where('data->task_id', $task->id)
                    ->exists();

                if ($alreadyNotified) {
                    $task->forceFill([
                        'deadline_reminder_sent_at' => now(),
                    ])->save();
                } elseif ($deadline->lessThanOrEqualTo($now)) {
                    $user->notify(new TaskDeadlineNotification($task));

                    $task->forceFill([
                        'deadline_reminder_sent_at' => now(),
                    ])->save();

                    $deadlineSent++;
                }
            }
        }

        $this->info("Upcoming reminders sent: {$upcomingSent}");
        $this->info("Deadline reminders sent: {$deadlineSent}");

        return self::SUCCESS;
    }
}
