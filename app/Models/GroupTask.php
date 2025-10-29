<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GroupTask extends Model
{
    protected $fillable = ['update_group_id', 'description'];

    public function updateGroup()
    {
        return $this->belongsTo(UpdateGroup::class);
    } 
}
