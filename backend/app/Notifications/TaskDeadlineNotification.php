<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskDeadlineNotification extends Notification
{
    use Queueable;

    protected $task;

    public function __construct($task)
    {
        $this->task = $task;
    }

    public function via(object $notifiable): array
    {
        $channels = ['database'];

        if ($notifiable->email_notifications) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    public function toMail(object $notifiable): MailMessage
    {
        $deadline = $this->task->due_date->format('M d, Y');

        $deadlineTime = $this->task->due_time
            ? date('h:i A', strtotime($this->task->due_time))
            : '11:59 PM';

        return (new MailMessage)
            ->subject('Task Deadline Reached - TaskFlow')
            ->greeting('Hello '.$notifiable->name.'!')
            ->line('The deadline for one of your tasks has arrived.')
            ->line('Task: '.$this->task->title)
            ->line('Due date: '.$deadline)
            ->line('Due time: '.$deadlineTime)
            ->line('Please review your task in TaskFlow.')
            ->salutation('Regards, TaskFlow');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'task_deadline',
            'title' => 'Task deadline reached',
            'message' => 'The deadline for "'.$this->task->title.'" has arrived.',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'icon' => 'alarm-clock',
        ];
    }
}
