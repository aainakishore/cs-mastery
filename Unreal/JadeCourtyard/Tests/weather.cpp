#include "../Plugins/JadeWeather/Source/JadeWeather/Public/UmbrellaPolicy.h"
#include <cassert>
#include <cstdio>

int main()
{
    Jade::UmbrellaPolicy swordsman, suiWen;
    assert(!swordsman.WantsOpen() && !swordsman.IsManual());
    swordsman.SetPrecipitation(true);
    assert(swordsman.WantsOpen() && !swordsman.IsManual());
    swordsman.Choose(false);
    swordsman.SetPrecipitation(true); // Rain to snow
    assert(!swordsman.WantsOpen() && swordsman.IsManual());
    swordsman.ResumeAutomatic();
    assert(swordsman.WantsOpen() && !swordsman.IsManual());
    swordsman.SetPrecipitation(false);
    assert(!swordsman.WantsOpen());
    swordsman.Choose(true);
    swordsman.SetPrecipitation(false); // Day to night
    assert(swordsman.WantsOpen() && swordsman.IsManual());
    swordsman.SetPrecipitation(true);
    assert(swordsman.WantsOpen() && !swordsman.IsManual());
    swordsman.Choose(false);
    swordsman.SetPrecipitation(false);
    assert(!swordsman.WantsOpen() && !swordsman.IsManual());
    swordsman.SetPrecipitation(true);
    assert(swordsman.WantsOpen());
    assert(!suiWen.WantsOpen() && !suiWen.IsManual());
    puts("Passed automatic, manual, wet continuity, dry reset, next storm and owner isolation checks.");
}
