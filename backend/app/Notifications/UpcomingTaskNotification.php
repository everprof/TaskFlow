<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class UpcomingTaskNotification extends Notification
{
    use Queueable;

    protected $task;

    public function __construct($task)
    {
        $this->task = $task;
    }

    /**
     * Determine the notification delivery channels.
     */
    public function via(object $notifiable): array
    {
        $channels = ['database'];

        if ($notifiable->email_notifications) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    /**
     * Email representation.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $deadline = $this->task->due_date->format('M d, Y');

        $deadlineTime = $this->task->due_time
            ? date('h:i A', strtotime($this->task->due_time))
            : '11:59 PM';

        return (new MailMessage)
            ->subject('Upcoming Task Reminder - TaskFlow')
            ->greeting('Hello '.$notifiable->name.'!')
            ->line('This is a reminder that one of your tasks is due in approximately 24 hours.')
            ->line('Task: '.$this->task->title)
            ->line('Due date: '.$deadline)
            ->line('Due time: '.$deadlineTime)
            ->line('Make sure you complete your task before the deadline.')
            ->salutation('Regards, TaskFlow');
    }

    /**
     * Database representation.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'upcoming_task',
            'title' => 'Upcoming task',
            'message' => 'Your task "'.$this->task->title.'" is due in 24 hours.',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'icon' => 'calendar-clock',
        ];
    }
}
