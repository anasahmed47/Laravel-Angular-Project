<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DailyUpdate extends Model
{
    protected $fillable = ['date', 'total_hours'];

    protected $casts = [
        'date' => 'date',
    ];

    public function groups()
    {
        return $this->hasMany(UpdateGroup::class)->orderBy('sort_order');
    }
}
