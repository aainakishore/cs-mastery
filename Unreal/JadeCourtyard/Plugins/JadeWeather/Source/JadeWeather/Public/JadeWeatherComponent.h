#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "UmbrellaPolicy.h"
#include "JadeWeatherComponent.generated.h"

UENUM(BlueprintType)
enum class EJadeSky : uint8 { Day, Night, Rain, Snow };

DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FJadeWeatherChanged, EJadeSky, Sky, bool, bWantsOpen, bool, bManual);

UCLASS(ClassGroup=(Jade), meta=(BlueprintSpawnableComponent))
class JADEWEATHER_API UJadeWeatherComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintAssignable, Category="Jade|Weather")
    FJadeWeatherChanged OnWeatherChanged;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="Jade|Weather")
    EJadeSky CurrentSky = EJadeSky::Day;

    UFUNCTION(BlueprintPure, Category="Jade|Weather")
    bool WantsUmbrellaOpen() const { return Policy.WantsOpen(); }

    UFUNCTION(BlueprintPure, Category="Jade|Weather")
    bool IsManual() const { return Policy.IsManual(); }

    UFUNCTION(BlueprintCallable, Category="Jade|Weather")
    void SetSky(EJadeSky Sky);

    UFUNCTION(BlueprintCallable, Category="Jade|Weather")
    void SetUmbrellaOpen(bool bOpen);

    UFUNCTION(BlueprintCallable, Category="Jade|Weather")
    void ResumeAutomatic();

private:
    Jade::UmbrellaPolicy Policy;
    void Notify();
};
