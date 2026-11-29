import { dotnet } from './_framework/dotnet.js';

const params = new URLSearchParams(window.location.search);
const mode = params.get('mode') || 'phone';
globalThis.getDemoMode = () => mode;

const isBrowser = typeof window !== 'undefined';
if (!isBrowser) throw new Error('Expected browser environment');

const dotnetRuntime = await dotnet
    .withDiagnosticTracing(false)
    .withApplicationArgumentsFromQuery()
    .create();

const config = dotnetRuntime.getConfig();
const loader = document.getElementById('avalonia-loader');
if (loader) loader.remove();
await dotnetRuntime.runMain(config.mainAssemblyName, [window.location.search]);
