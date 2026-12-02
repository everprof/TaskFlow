<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskCompletedNotification extends Notification
{
    use Queueable;

    protected $task;

    public function __construct($task)
    {
        $this->task = $task;
    }

    /**
     * Get the notification delivery channels.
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
     * Get the email representation.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Task Completed - TaskFlow')
            ->greeting('Well done, '.$notifiable->name.'!')
            ->line('You have successfully completed a task.')
            ->line('Task: '.$this->task->title)
            ->line('Keep up the great work!')
            ->salutation('Regards, TaskFlow');
    }

    /**
     * Get the database representation.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'task_completed',
            'title' => 'Task completed',
            'message' => 'You completed "'.$this->task->title.'".',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'icon' => 'check-circle',
        ];
    }
}
