import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function PredictionsTab() {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Game Predictions</CardTitle>
            <CardDescription>
              Powered by our custom prediction model
            </CardDescription>
          </div>
          <Badge className="bg-green-600">85% Accuracy</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="rounded-lg border p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-red-600" />
                <span className="font-medium">Chiefs</span>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Prediction</div>
                <div className="font-bold">27-24</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Bills</span>
                <div className="h-8 w-8 rounded-full bg-blue-600" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Win Probability</h4>
                <div className="flex items-center gap-2">
                  <div className="h-2 bg-slate-200 rounded-full flex-1">
                    <div
                      className="h-2 bg-red-600 rounded-full"
                      style={{ width: "58%" }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">58%</span>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Key Factor</h4>
                <p className="text-sm">
                  Chiefs&apos; red zone efficiency (68%)
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-green-600" />
                <span className="font-medium">Eagles</span>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Prediction</div>
                <div className="font-bold">31-28</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Cowboys</span>
                <div className="h-8 w-8 rounded-full bg-blue-800" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Win Probability</h4>
                <div className="flex items-center gap-2">
                  <div className="h-2 bg-slate-200 rounded-full flex-1">
                    <div
                      className="h-2 bg-green-600 rounded-full"
                      style={{ width: "53%" }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">53%</span>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Key Factor</h4>
                <p className="text-sm">
                  Eagles&apos; rushing attack vs Cowboys&apos; run defense
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/data">View Model Data</Link>
        </Button>
        <Button asChild>
          <Link href="/predictions">All Predictions</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
