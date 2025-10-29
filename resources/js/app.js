import './bootstrap';
import angular from 'angular';
import 'angular-route';


const app = angular.module('dailyUpdateApp', ['ngRoute']);

app.config(['$routeProvider', '$locationProvider', function($routeProvider, $locationProvider){
    $routeProvider
    .when('/daily-updates', {
    templateUrl: '/templates/updates-list.html',
    controller: 'UpdatesListCtrl',
    controllerAs: 'vm'
    })
    .when('/daily-updates/create', {
    templateUrl: '/templates/updates-form.html',
    controller: 'UpdateFormCtrl',
    controllerAs: 'vm'
    })
    .when('/daily-updates/edit/:id', {
    templateUrl: '/templates/updates-form.html',
    controller: 'UpdateFormCtrl',
    controllerAs: 'vm'
    })
    .when('/daily-updates/view/:id', {
    templateUrl: '/templates/updates-view.html',
    controller: 'UpdateViewCtrl',
    controllerAs: 'vm'
    })
    .otherwise({
    redirectTo: '/daily-updates'
    });

// Clean URLs without hash
$locationProvider.html5Mode(true);
}]);
  
app.factory('DailyService', ['$http', function($http){
const base = '/api/daily-updates';
return {
    all: () => $http.get(base).then(r => r.data),
    get: (id) => $http.get(base + '/' + id).then(r => r.data),
    create: (payload) => $http.post(base, payload).then(r => r.data),
    update: (id, payload) => $http.put(base + '/' + id, payload).then(r => r.data),
    remove: (id) => $http.delete(base + '/' + id).then(r => r.data)
};
}]);

// List controller
app.controller('UpdatesListCtrl', ['DailyService', '$window', function(DailyService, $window){
    const vm = this;
    vm.updates = [];
    vm.loading = true;

    vm.load = function(){
        vm.loading = true;
        DailyService.all().then(d => {
        vm.updates = d;
        }).finally(() => vm.loading = false);
    };

    vm.delete = function(update){
        if(!$window.confirm('Delete this update?')) return;
        DailyService.remove(update.id).then(() => vm.load());
    };

    vm.load();
    }]);

    // Create/Edit controller
    app.controller('UpdateFormCtrl', ['DailyService', '$routeParams', '$location', function(DailyService, $routeParams, $location){
    const vm = this;
    vm.isEditing = !!$routeParams.id;
    vm.output = null;

    vm.initNew = function(){
        vm.update = {
        date: new Date().toISOString().split('T')[0],
        total_hours: '',
        groups: []
        };
    };

    vm.addGroup = function(){
        vm.update.groups.push({ title: '', hours: '', minutes: '', sort_order: vm.update.groups.length, tasks: [''] });
    };

    vm.removeGroup = function(index){
        vm.update.groups.splice(index,1);
    };

    vm.moveUp = function(index){
        if(index === 0) return;
        const arr = vm.update.groups;
        const t = arr[index-1];
        arr[index-1] = arr[index];
        arr[index] = t;
    };

    vm.moveDown = function(index){
        if(index === vm.update.groups.length - 1) return;
        const arr = vm.update.groups;
        const t = arr[index+1];
        arr[index+1] = arr[index];
        arr[index] = t;
    };

    vm.save = function(){
        // Normalize groups: ensure sort_order and trim empty tasks
        vm.update.groups.forEach((g, i) => {
        g.sort_order = i;
        g.tasks = (g.tasks || []).filter(t => t && t.trim().length > 0);
        });

        if(vm.isEditing){
        DailyService.update($routeParams.id, vm.update).then(() => {
            $location.path('/daily-updates');
        }, err => {
            alert('Could not update: ' + (err.data?.error || 'Server error'));
        });
        } else {
        DailyService.create(vm.update).then(() => {
            $location.path('/daily-updates');
        }, err => {
            alert('Could not save: ' + (err.data?.error || 'Server error'));
        });
        }
    };

    vm.generate = function(){
        const dateObj = new Date(vm.update.date);
        const dateStr = dateObj.toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' });
        let out = `🗓 Daily Update – ${dateStr}\n\n`;

        vm.update.groups.forEach(g => {
        out += `#### ${g.title}${g.hours ? ' (' + g.hours + ')' : ''}\n`;
        (g.tasks || []).forEach(t => out += `- ${t}\n`);
        out += '\n';
        });

        out += `**🕒 Total Hours:** ${vm.update.total_hours || ''}`;
        vm.output = out;
    };

    // load existing or init
    if(vm.isEditing){
        DailyService.get($routeParams.id).then(d => {
        // transform loaded data into form-friendly structure
        vm.update = {
            date: new Date(d.date).toISOString().split('T')[0],
            total_hours: d.total_hours,
            groups: (d.groups || []).map(g => ({
            id: g.id,
            title: g.title,
            hours: g.hours,
            sort_order: g.sort_order || 0,
            tasks: (g.tasks || []).map(t => t.description)
            }))
        };
        }, () => {
        alert('Could not load update');
        });
    } else {
        vm.initNew();
    }
    }]);

    // View controller
    app.controller('UpdateViewCtrl', ['DailyService', '$routeParams', function(DailyService, $routeParams){
    const vm = this;
    vm.update = { groups: [] };
    vm.output = null;

    vm.load = function(){
        DailyService.get($routeParams.id).then(d => vm.update = d);
    };

    vm.generate = function(){
        const dateObj = new Date(vm.update.date);
        const dateStr = dateObj.toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' });
        let out = `🗓 Daily Update – ${dateStr}\n\n`;

        (vm.update.groups || []).forEach(g => {
        out += `#### ${g.title}${g.hours ? ' (' + g.hours + ')' : ''}\n`;
        (g.tasks || []).forEach(t => out += `- ${t.description}\n`);
        out += '\n';
        });

        out += `**🕒 Total Hours:** ${vm.update.total_hours || ''}`;
        vm.output = out;
    };

    vm.load();
    }]);