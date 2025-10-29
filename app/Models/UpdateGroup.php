<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UpdateGroup extends Model
{
    protected $fillable = ['daily_update_id', 'title', 'hours', 'minutes', 'sort_order'];

    public function tasks()
    {
        return $this->hasMany(GroupTask::class);
    }

    public function dailyUpdate()
    {
        return $this->belongsTo(DailyUpdate::class);
    } 
}
