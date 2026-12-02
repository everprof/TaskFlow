<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('email_notifications')->default(true);
            $table->boolean('deadline_reminders')->default(true);
            $table->boolean('upcoming_task_alerts')->default(true);
            $table->boolean('task_completion_notifications')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'email_notifications',
                'deadline_reminders',
                'upcoming_task_alerts',
                'task_completion_notifications',
            ]);
        });
    }
};
