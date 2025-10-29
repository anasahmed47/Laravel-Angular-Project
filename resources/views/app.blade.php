<!doctype html>
<html lang="en" ng-app="dailyUpdateApp">
<head>
  <meta charset="utf-8">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Daily Updates</title>
  <base href="/"> {{-- Required for AngularJS HTML5 mode --}}
  @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body class="bg-gray-100 text-gray-800 font-sans min-h-screen">
  <div class="max-w-5xl mx-auto p-6">
    <div ng-view></div>
  </div>
</body>
</html>
