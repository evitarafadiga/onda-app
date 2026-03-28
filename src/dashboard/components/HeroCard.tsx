import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/store/authStore";
export function HeroCard() {
    const { user } = useAuthStore();
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Avatar>
                    <AvatarImage className="w-[100px] h-[100px]" src="/thispersondoesnotexist.jpg" alt="This Person Does Not Exist" />
                    <AvatarFallback></AvatarFallback>
                </Avatar>
                <CardTitle className="text-sm font-medium">Welcome back, {user?.name}</CardTitle>
                <CardTitle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold"></div>
                <p className="text-xs text-muted-foreground">
                
                </p>
            </CardContent>
        </Card>
    );
}
