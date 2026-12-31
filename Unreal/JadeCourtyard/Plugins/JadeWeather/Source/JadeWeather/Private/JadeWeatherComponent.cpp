#include "JadeWeatherComponent.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_MODULE(FDefaultModuleImpl, JadeWeather)

void UJadeWeatherComponent::SetSky(EJadeSky Sky)
{
    if (Sky == CurrentSky) return;
    CurrentSky = Sky;
    Policy.SetPrecipitation(Sky == EJadeSky::Rain || Sky == EJadeSky::Snow);
    Notify();
}

void UJadeWeatherComponent::SetUmbrellaOpen(bool bOpen)
{
    if (Policy.IsManual() && Policy.WantsOpen() == bOpen) return;
    Policy.Choose(bOpen);
    Notify();
}

void UJadeWeatherComponent::ResumeAutomatic()
{
    if (!Policy.IsManual()) return;
    Policy.ResumeAutomatic();
    Notify();
}

void UJadeWeatherComponent::Notify()
{
    OnWeatherChanged.Broadcast(CurrentSky, Policy.WantsOpen(), Policy.IsManual());
}
