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
        Schema::create('audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('auditorName')->nullable();
            $table->string('auditorSection')->nullable();
            $table->string('niveau')->nullable();
            $table->integer('lineNumber')->nullable();
            $table->json('responses')->nullable();
            $table->integer('totalQuestions')->default(5);
            $table->integer('answeredQuestions')->default(0);
            $table->integer('okCount')->default(0);
            $table->integer('nokCount')->default(0);
            $table->integer('naCount')->default(0);
            $table->decimal('compliancePercentage', 5, 2)->default(0);
            $table->string('status')->default('Non Conforme');
            $table->date('date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audits');
    }
};
