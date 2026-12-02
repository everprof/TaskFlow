<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();

            // Task owner
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // Basic task information
            $table->string('title');
            $table->text('description')->nullable();

            // Task organization
            $table->string('category')->nullable();
            $table->string('priority')->default('medium');
            $table->string('status')->default('pending');

            // Scheduling
            $table->date('due_date')->nullable();
            $table->time('due_time')->nullable();

            // Completion tracking
            $table->timestamp('completed_at')->nullable();

            $table->timestamps();

            // Database indexes
            $table->index(['user_id', 'status']);
            $table->index(['user_id', 'due_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
